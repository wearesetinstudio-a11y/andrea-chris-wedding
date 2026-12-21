$ErrorActionPreference = 'Stop'

function Write-HookJson([hashtable]$Payload) {
  $Payload | ConvertTo-Json -Compress -Depth 6
}

function Get-HookPayload {
  $raw = [Console]::In.ReadToEnd()
  if ([string]::IsNullOrWhiteSpace($raw)) {
    return $null
  }
  $start = $raw.IndexOf('{')
  if ($start -lt 0) {
    return $null
  }
  return ($raw.Substring($start) | ConvertFrom-Json)
}

function Test-PromptForbidsScreenshots([string]$Text) {
  if ([string]::IsNullOrWhiteSpace($Text)) { return $false }
  return $Text -match '(?i)((do not|don''t|dont|never|no|without|avoid|stop).{0,48}screenshot|nie\s+r[oó]b.{0,32}screenshot|bez\s+screenshot|nie\s+r[oó]b.{0,20}screen)'
}

function Test-PromptRequestsScreenshots([string]$Text) {
  if ([string]::IsNullOrWhiteSpace($Text)) { return $false }
  if (Test-PromptForbidsScreenshots $Text) { return $false }
  return $Text -match '(?i)((\b(take|capture|make|send|show|attach)\b.{0,40}\bscreenshots?\b)|(\bzr[oó]b\b.{0,24}\b(screenshot|screena|screen)\b)|(\bscreenshots?\b.{0,24}\b(please|prosz[eę])\b))'
}

function Test-PromptForbidsBrowser([string]$Text) {
  if ([string]::IsNullOrWhiteSpace($Text)) { return $false }
  return $Text -match '(?i)((do not|don''t|dont|never|no|without|avoid|stop).{0,48}browser|nie\s+otwieraj.{0,24}przegl|bez\s+przegl)'
}

function Test-PromptRequestsBrowser([string]$Text) {
  if ([string]::IsNullOrWhiteSpace($Text)) { return $false }
  if (Test-PromptForbidsBrowser $Text) { return $false }
  if (Test-PromptRequestsScreenshots $Text) { return $true }
  return $Text -match '(?i)((\b(open|use|check|verify|inspect)\b.{0,40}\bbrowser\b)|(\bbrowser\b.{0,24}\b(please|check)\b)|(\b(otw[oó]rz|sprawd[zź]|u[zż]yj)\b.{0,32}\bprzegl)|(\bw przegl[aą]darce\b))'
}

function Get-StatePath($Payload) {
  $id = [string]$Payload.conversation_id
  if ([string]::IsNullOrWhiteSpace($id)) { $id = 'unknown' }
  $safe = ($id -replace '[^a-zA-Z0-9._-]', '_')
  $dir = Join-Path $env:TEMP 'grok-build-browser-guard'
  if (-not (Test-Path $dir)) {
    New-Item -ItemType Directory -Path $dir | Out-Null
  }
  return (Join-Path $dir "$safe.txt")
}

function Get-LatestUserText([string]$TranscriptPath) {
  if ([string]::IsNullOrWhiteSpace($TranscriptPath) -or -not (Test-Path -LiteralPath $TranscriptPath)) {
    return ''
  }
  $lines = Get-Content -LiteralPath $TranscriptPath -ErrorAction SilentlyContinue
  for ($i = $lines.Count - 1; $i -ge 0; $i--) {
    $line = $lines[$i]
    if ($line -notmatch '"role"\s*:\s*"user"') { continue }
    if ($line -match '<user_query>([\s\S]*?)</user_query>') {
      return $Matches[1]
    }
  }
  return ''
}

function Get-GuardFlags($Payload) {
  $statePath = Get-StatePath $Payload
  $generation = [string]$Payload.generation_id
  if ((Test-Path -LiteralPath $statePath) -and -not [string]::IsNullOrWhiteSpace($generation)) {
    $saved = Get-Content -LiteralPath $statePath -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($saved -match '^(allow|deny)\|(allow|deny)\|(.+)$' -and $Matches[3] -eq $generation) {
      return @{
        screenshots = ($Matches[1] -eq 'allow')
        browser = ($Matches[2] -eq 'allow')
      }
    }
  }

  $latest = Get-LatestUserText ([string]$Payload.transcript_path)
  return @{
    screenshots = (Test-PromptRequestsScreenshots $latest)
    browser = (Test-PromptRequestsBrowser $latest)
  }
}

function Get-ToolInputText($Payload) {
  if ($null -eq $Payload.tool_input) { return '' }
  if ($Payload.tool_input -is [string]) { return [string]$Payload.tool_input }
  return ($Payload.tool_input | ConvertTo-Json -Compress -Depth 8)
}

function Test-IsScreenshotCapture($Payload) {
  $toolName = [string]$Payload.tool_name
  if ($toolName -match 'browser_take_screenshot') { return $true }
  $inputText = Get-ToolInputText $Payload
  if ($inputText -match 'browser_take_screenshot') { return $true }
  if ($inputText -match 'Page\.captureScreenshot') { return $true }
  return $false
}

function Test-IsBrowserTool($Payload) {
  $toolName = [string]$Payload.tool_name
  if ($toolName -match '(^|:)browser_') { return $true }

  $server = [string]$Payload.mcp_server_name
  if ($server -match 'browser') { return $true }

  $inputText = Get-ToolInputText $Payload
  if ($inputText -match 'cursor-ide-browser') { return $true }
  if ($inputText -match '"toolName"\s*:\s*"browser_') { return $true }
  return $false
}

try {
  $payload = Get-HookPayload
  if ($null -eq $payload) {
    Write-Output (Write-HookJson @{ permission = 'allow'; continue = $true })
    exit 0
  }

  $eventName = [string]$payload.hook_event_name

  if ($eventName -eq 'beforeSubmitPrompt') {
    $prompt = [string]$payload.prompt
    $shot = if (Test-PromptRequestsScreenshots $prompt) { 'allow' } else { 'deny' }
    $browser = if (Test-PromptRequestsBrowser $prompt) { 'allow' } else { 'deny' }
    $generation = [string]$payload.generation_id
    if ([string]::IsNullOrWhiteSpace($generation)) { $generation = 'unknown' }
    Set-Content -LiteralPath (Get-StatePath $payload) -Value "$shot|$browser|$generation" -Encoding ascii
    Write-Output (Write-HookJson @{ continue = $true })
    exit 0
  }

  $isScreenshot = Test-IsScreenshotCapture $payload
  $isBrowser = Test-IsBrowserTool $payload
  if (-not $isScreenshot -and -not $isBrowser) {
    Write-Output (Write-HookJson @{ permission = 'allow' })
    exit 0
  }

  $flags = Get-GuardFlags $payload

  if ($isScreenshot -and -not $flags.screenshots) {
    Write-Output (Write-HookJson @{
      permission = 'deny'
      user_message = 'Screenshot capture is blocked to save credits. Ask for a screenshot in the chat if you want one.'
      agent_message = 'Screenshot capture is blocked by a project hook. Do not retry browser_take_screenshot or Page.captureScreenshot. The user checks the visual result. Take a screenshot only if the user explicitly asks for one in the current message.'
    })
    exit 0
  }

  if ($isBrowser -and -not $flags.browser) {
    Write-Output (Write-HookJson @{
      permission = 'deny'
      user_message = 'Browser use is blocked because you check the page yourself. Ask to open the browser if you want the agent to use it.'
      agent_message = 'Browser tools are blocked by a project hook. Do not open, navigate, snapshot, or inspect the page in the browser. The user checks the visual result. Use the browser only if the current message explicitly asks for it.'
    })
    exit 0
  }

  Write-Output (Write-HookJson @{ permission = 'allow' })
  exit 0
} catch {
  Write-Output (Write-HookJson @{
    permission = 'deny'
    user_message = 'Browser guard failed and blocked the browser action.'
    agent_message = 'The browser guard hook failed. Do not open the browser or capture screenshots. Continue in code only.'
  })
  exit 0
}
