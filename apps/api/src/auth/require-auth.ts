import type { FastifyReply, FastifyRequest } from "fastify";
import { createRemoteJWKSet, jwtVerify } from "jose";
import {env} from '../env.js';

const issuer = `${env.SUPABASE_URL}/auth/v1`;
const JWKS = createRemoteJWKSet(new URL(`${issuer}/.well-known/jwks.json`));

declare module "fastify" {
    interface FastifyRequest{
        userId: string;
    }
}

export async function requireAuth(req: FastifyRequest, reply: FastifyReply){
    const header = req.headers.authorization;
    if(!header?.startsWith("Bearer ")) {
        return reply.code(401).send({ error: "missing token" });
    }

    try{
        const {payload} = await jwtVerify(header.slice("Bearer ".length), JWKS, {
            issuer,
            audience: "authenticated",
        });

        if(!payload.sub) throw new Error("token has no subject");

        req.userId = payload.sub;
    } catch(err){
        req.log.warn({err: String(err)}, "jwt verification failed");
        return reply.code(401).send({error: "Invalid token"});
    }
}