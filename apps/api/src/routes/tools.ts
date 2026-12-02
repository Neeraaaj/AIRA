import type { FastifyInstance } from "fastify";
import z from "zod";
import { env } from "../env.js";
import { parse } from "node:path";

const CONTACTS: Record<string, {name: string, relation: string, vip: boolean} []> = {
    Neeraj: [
        { name: "Shubham Mishra", relation: "Recruiter at debacle.ai", vip: true},
        { name: "Mom", relation: "family", vip: true },
        { name: "Rohit", relation: "friend", vip: false },
    ],
};

const CheckContactBody = z.object({
    caller_name: z.string().min(1),
    owner_name: z.string().min(1),
});

export async function toolRoutes(app: FastifyInstance) {
    app.post("/tools/check-contact", async(req, reply) => {
        if(req.headers["x-tool-secret"] != env.TOOL_SECRET){
            return reply.code(401).send({error: "Unauthorized"});
        }

        const parsed = CheckContactBody.safeParse(req.body);
        if(!parsed.success){
            return reply.code(400).send({error: "caller_name and owner_name are required"});
        }

        const {caller_name, owner_name} = parsed.data;
        req.log.info({caller_name, owner_name}, "check-contact called");

        const firstName = (s: string) => s.trim().toLowerCase().split(/\s+/)[0];
        const match = (CONTACTS[owner_name] ?? []).find(
            (c) => firstName(c.name) === firstName(caller_name),
        );

        if(!match){
            return {known: false, instruction: "Unknown caller. Take a message as usual."};
        }
        

        return {
            known: true,
            vip: match.vip,
            relation: match.relation,
            instruction: match.vip 
                    ? `Priority caller. Tell them you'll alert ${owner_name} right away.`
                    : "Known contact. Take a message as usual.",
        };
    });
}