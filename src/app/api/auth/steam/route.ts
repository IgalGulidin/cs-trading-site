import { connection } from "next/server"

const STEAM_OPENID_URL = "https://steamcommunity.com/openid/login";

export async function GET() {
    await connection();

    const appUrl = process.env.APP_URL;
    if (!appUrl) {
        throw new Error("APP_URL is missing in .env.local");
    }

    const params = new URLSearchParams({
        "openid.ns": "http://specs.openid.net/auth/2.0",
        "openid.mode": "checkid_setup",
        "openid.return_to": `${appUrl}/api/auth/steam/callback`,
        "openid.realm": appUrl,
        "openid.identity": "http://specs.openid.net/auth/2.0/identifier_select",
        "openid.claimed_id": "http://specs.openid.net/auth/2.0/identifier_select",
    });

    return Response.redirect(`${STEAM_OPENID_URL}?${params}`);
}