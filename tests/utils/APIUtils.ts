import { APIRequestContext } from "@playwright/test";

type AuthMethod = 'Basic' | 'API_KEY';

interface ApiStructure {
    apiContext: APIRequestContext
    url: string;
    AuthMethod: AuthMethod;
    userName?: string;
    password?: string;
    apiKey?: string;
}

export class APIUtils implements ApiStructure {
    static placeOrder(arg0: string, arg1: { country: string; productOrderedId: string; }) {
        throw new Error('Method not implemented.');
    }

    url: string;
    AuthMethod: AuthMethod;
    apiContext: APIRequestContext;
    userName?: string | undefined;
    password?: string | undefined;
    apiKey?: string | undefined;
    private token?: string;

    constructor(
        apiContext: APIRequestContext,
        url: string,
        AuthMethod: AuthMethod,
        userName?: string,
        password?: string,
        apiKey?: string
    ) {
        this.url = url;
        this.AuthMethod = AuthMethod;
        this.apiContext = apiContext;
        this.userName = userName;
        this.password = password;
        this.apiKey = apiKey;
    }

    async getToken() {
        let loginResponse;

        if (this.AuthMethod === 'Basic') {
            const loginPayload = {
                userEmail: this.userName,
                userPassword: this.password,
            };
            loginResponse = await this.apiContext.post(this.url, {
                data: loginPayload,
            });
            const responseBody = await loginResponse.json();
            this.token = responseBody.token;
        } else if (this.AuthMethod === 'API_KEY') {
            this.token = this.apiKey;
        }
        return this.token;

    }

    async placeOrder(url: string, payload: object) {
        const ordersApi = await this.apiContext.post(url, {
            data: { "orders": [payload] },
            headers: {
                'authorization': this.token as string,
                'content-type': 'application/json'
            }
        })
        return ordersApi.json();
    }
}