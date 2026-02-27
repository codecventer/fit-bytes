import axios, { AxiosResponse } from "axios";
import ResponseHandler from "../utils/response";
import "dotenv/config";

interface Auth0User {
  user_id: string;
  email: string;
  email_verified: boolean;
  name: string;
  nickname: string;
  picture: string;
  updated_at: string;
  created_at: string;
  identities: Array<{
    connection: string;
    user_id: string;
    provider: string;
    isSocial: boolean;
  }>;
  app_metadata: Record<string, any>;
  user_metadata: Record<string, any>;
  last_ip: string;
  last_login: string;
  logins_count: number;
}

/**
 * Fetches user by email address
 *
 * @param {string} emailAddress
 * @returns {Promise<Object>}
 */
export async function getUserByEmail(
  emailAddress: string,
): Promise<ResponseHandler> {
  const options = {
    method: "GET",
    url: `${process.env.NEXT_PUBLIC_AUTH0_DOMAIN}/api/v2/users`,
    params: { q: `email:${emailAddress}`, search_engine: "v3" },
    headers: {
      authorization: `Bearer ${process.env.NEXT_PUBLIC_AUTH0_ACCESS_TOKEN}`,
    },
  };

  try {
    const getUserByEmailResponse: AxiosResponse<Auth0User[]> =
      await axios.request(options);
    if (getUserByEmailResponse.data.length === 0) {
      return ResponseHandler.notFound("User not found", emailAddress);
    } else {
      return ResponseHandler.success(
        "Successfully fetched user by email",
        getUserByEmailResponse.data,
      );
    }
  } catch (error: any) {
    return ResponseHandler.error(
      undefined,
      "Failed to fetch user by email",
      error?.response?.data?.message,
    );
  }
}

/**
 * Mock user login
 *
 * @param {string} emailAddress
 * @param {string} password
 * @returns {Promise<Object>}
 */
export async function loginUser(
  emailAddress: string,
  password: string,
): Promise<ResponseHandler> {
  const options: any = {
    method: "POST",
    url: `${process.env.NEXT_PUBLIC_AUTH0_DOMAIN}/oauth/token`,
    headers: { "Content-Type": "application/json" },
    data: {
      grant_type: "password",
      username: emailAddress,
      password: password,
      client_id: process.env.NEXT_PUBLIC_AUTH0_CLIENT_ID!,
      client_secret: process.env.NEXT_PUBLIC_AUTH0_CLIENT_SECRET!,
      realm: "Username-Password-Authentication",
    },
  };

  try {
    const loginResponse = await axios.request<any>(options);
    return ResponseHandler.success(
      "Successfully logged in user",
      loginResponse.data.scope,
    );
  } catch (error: any) {
    return ResponseHandler.error(
      undefined,
      "Failed to login user",
      error?.response?.data?.error_description,
    );
  }
}

/**
 * Updates given user's token amount by either adding or deducting given amount
 *
 * @param {string} emailAddress
 * @param {number} tokenAmount - Amount to add or subtract from user's current token amount
 * @param {string} mathOperator - Should either be "+" or "-"
 * @returns {Promise<Object>|string} JSON response or string response
 */
export async function updateUserTokens(
  emailAddress: string,
  tokenAmount: number | string,
  mathOperator: "+" | "-",
): Promise<any> {
  let updatedTokenAmount: number;
  let updateUserTokensResponse: AxiosResponse<any>;

  const optionsGet = {
    method: "GET",
    url: `${process.env.NEXT_PUBLIC_AUTH0_DOMAIN}/api/v2/users`,
    params: { q: `email:${emailAddress}`, search_engine: "v3" },
    headers: {
      authorization: `Bearer ${process.env.NEXT_PUBLIC_AUTH0_ACCESS_TOKEN}`,
    },
  };

  try {
    const response = await axios.request<Auth0User[]>(optionsGet);
    if (response.data.length === 0) {
      return ResponseHandler.notFound("User not found", emailAddress);
    }

    const user = response.data[0];
    const userId = user.user_id;
    const currentTokens = Number(user.user_metadata?.tokens || 0);
    const tokenAmountNumber = Number(tokenAmount);
    if (isNaN(tokenAmountNumber)) {
      return ResponseHandler.badRequest("Invalid token amount", tokenAmount);
    }

    if (mathOperator === "+") {
      updatedTokenAmount = currentTokens + tokenAmountNumber;
    } else if (mathOperator === "-") {
      updatedTokenAmount = currentTokens - tokenAmountNumber;
    } else {
      return ResponseHandler.error(
        undefined,
        "A subtraction or addition mathematical operator is required",
        undefined,
      );
    }

    const updatedMetadata = {
      user_metadata: {
        tokens: updatedTokenAmount,
      },
    };

    const optionsUpdate = {
      method: "PATCH",
      url: `${process.env.NEXT_PUBLIC_AUTH0_DOMAIN}/api/v2/users/${userId}`,
      headers: {
        authorization: `Bearer ${process.env.NEXT_PUBLIC_AUTH0_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      data: updatedMetadata,
    };

    try {
      updateUserTokensResponse = await axios.request<any>(optionsUpdate);
    } catch (error) {
      return ResponseHandler.error(
        undefined,
        "Failed to update user tokens",
        error instanceof Error ? error.message : String(error),
      );
    }

    return ResponseHandler.success(
      "Successfully updated user tokens",
      updateUserTokensResponse.data.user_metadata.tokens,
    );
  } catch (error) {
    return ResponseHandler.error(
      undefined,
      "Failed to update user tokens",
      error instanceof Error ? error.message : String(error),
    );
  }
}
