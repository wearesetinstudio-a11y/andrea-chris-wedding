export type ItineraryEvent = {
	time: string;
	title: string;
	venue: string;
	mapUrl: string;
};

export type ItineraryDay = {
	id: string;
	month: string;
	year: string;
	dayNumber: string;
	label: string;
	weekday: string;
	description: string;
	events: ItineraryEvent[];
	/** Optional note under the schedule (e.g. what follows) */
	footer?: string;
};

/** Wedding weekend — Fri 9 / Sat 10 / Sun 11 April 2027 (civil ceremony Saturday). */
export const itineraryDays: ItineraryDay[] = [
	{
		id: 'night-before',
		month: 'Abril',
		year: '2027',
		dayNumber: '09',
		label: 'The Night Before',
		weekday: 'Viernes',
		description:
			'Para quienes ya se encuentren en Boquete y deseen acompañarnos, nos encantaría comenzar este fin de semana compartiendo una cena y brindando por todo lo que está por venir.',
		events: [
			{
				time: '7:00 p. m.',
				title: 'Welcome Dinner',
				venue: 'Restaurante Retrogusto',
				mapUrl: 'https://maps.google.com/?q=Restaurante+Retrogusto+Boquete',
			},
			{
				time: '9:00 p. m.',
				title: 'After Dinner Drinks',
				venue: 'Boquete Brewing Company',
				mapUrl: 'https://maps.google.com/?q=Boquete+Brewing+Company',
			},
		],
	},
	{
		id: 'big-day',
		month: 'Abril',
		year: '2027',
		dayNumber: '10',
		label: 'The Big Day',
		weekday: 'Sábado',
		description:
			'¡Llegó el gran día! Nos hace mucha ilusión compartir con ustedes este momento tan especial.',
		events: [
			{
				time: '4:00 p. m.',
				title: 'Ceremonia civil',
				venue: 'Jardines del Hotel Panamonte',
				mapUrl: 'https://maps.google.com/?q=Hotel+Panamonte+Boquete',
			},
		],
		footer: 'A continuación | Cóctel, cena y celebración',
	},
	{
		id: 'morning-after',
		month: 'Abril',
		year: '2027',
		dayNumber: '11',
		label: 'The Morning After',
		weekday: 'Domingo',
		description: 'Para cerrar juntos este fin de semana tan especial.',
		events: [
			{
				time: '9:30 a. m.',
				title: 'Farewell Breakfast',
				venue: 'Hotel Panamonte',
				mapUrl: 'https://maps.google.com/?q=Hotel+Panamonte+Boquete',
			},
		],
	},
];
