import type { NextRequest } from "next/server";
import { createSession } from "@/lib/session"

const STEAM_OPENID_URL = "https://steamcommunity.com/openid/login";

const STEAM_ID_PATTERN = /^https:\/\/steamcommunity\.com\/openid\/id\/(\d{17})$/;

export async function GET(request: NextRequest) {
    
    const appUrl = process.env.APP_URL;
    if (!appUrl) {
        throw new Error("APP_URL is missing in .env.local");
    }

    function fail() {
        return Response.redirect(`${appUrl}/profile?error=login_failed`);
    }

    const params = request.nextUrl.searchParams;

    if (params.get("openid.mode") !== "id_res") return fail();
    if (params.get("openid.op_endpoint") !== STEAM_OPENID_URL) return fail();
    if (params.get("openid.return_to") !== `${appUrl}/api/auth/steam/callback`) return fail();

    const signedFields = (params.get("openid.signed") ?? "").split(",");
    if (!signedFields.includes("claimed_id") || !signedFields.includes("return_to")) return fail();

    const claimedId = params.get("openid.claimed_id") ?? "";
    const match = claimedId.match(STEAM_ID_PATTERN);
    if (!match) return fail();
    const steamId = match[1];

    const checkParams = new URLSearchParams(params);
    checkParams.set("openid.mode", "check_authentication");

    const steamResponse = await fetch(STEAM_OPENID_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded"},
        body: checkParams,
    });
    const answer = await steamResponse.text();

    if (!answer.split("\n").includes("is_valid:true")) return fail();

    await createSession(steamId)
    return Response.redirect(`${appUrl}/profile`);
}