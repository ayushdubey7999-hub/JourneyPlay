import { getState, resetStore } from "@/lib/store";

async function run() {
	await resetStore();
	const state = await getState();

	console.log(
		JSON.stringify(
			{
				users: state.users.length,
				partners: state.partners.length,
				offerings: state.offerings.length,
				bookings: state.bookings.length,
				sessions: state.sessions.length,
				content: state.content.length
			},
			null,
			2
		)
	);
}

run().catch((error) => {
	console.error(error);
	process.exit(1);
});