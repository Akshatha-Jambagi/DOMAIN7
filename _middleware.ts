import { EventContext } from '@cloudflare/workers-types';
import { parseJwt } from '@cfworker/jwt';
import { Data, DecodedToken, Env, User } from './types';

async function authentication(context: EventContext<Env, string, Data>) {
	const { data, env, request } = context;

	const encodedToken =
		request.headers.get('authorization')?.substring(7) || '';
	if (encodedToken === '') {
		return Response.json(
			{ error: 'Bearer token required' },
			{
				status: 401,
			}
		);
	}

	const result = await parseJwt(
		encodedToken,
		env.JWT_ISSUER,
		env.JWT_AUDIENCE
	);
	if (result.valid === false) {
		return Response.json(
			{ error: result.reason },
			{
				status: 401,
			}
		);
	}

	const decodedToken = result.payload as DecodedToken;
	data.decodedToken = decodedToken;
	data.encodedToken = encodedToken;
	data.user = new User(decodedToken);

	return context.next();
}

function logging(context: EventContext<Env, string, Data>) {
	return context.next();
}

export const onRequest = [logging, authentication];
