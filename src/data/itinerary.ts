export type ItineraryEvent = {
	time: string;
	title: string;
	venue: string;
	mapUrl: string;
	/** Optional line under the event */
	note?: string;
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
			'Estaremos en Boquete Brewing Company tomando unas cervezas y calentando motores para el gran día. Llégate!',
		events: [
			{
				time: '8:30 p. m.',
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
		footer: 'Seguido de un cóctel, cena y una noche de celebración.',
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
				title: 'Meye Bounore',
				venue: 'Boquete',
				mapUrl: 'https://maps.google.com/?q=Meye+Bounore+Boquete',
				note: 'Comida Panameña Tradicional',
			},
		],
	},
];
