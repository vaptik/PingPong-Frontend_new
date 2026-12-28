const ACCESS_TOKEN_KEY = 'pp_access_token';
const REFRESH_TOKEN_KEY = 'pp_refresh_token';
const EXPIRES_AT_KEY = 'pp_expires_at';

type AccessTokenResponse = {
  accessToken: string | null;
  refreshToken: string | null;
  expiresIn: number;
};

export const tokenStorage = {
  getAccessToken(): string | null {
    try {
      return localStorage.getItem(ACCESS_TOKEN_KEY);
    } catch {
      return null;
    }
  },

  getRefreshToken(): string | null {
    try {
      return localStorage.getItem(REFRESH_TOKEN_KEY);
    } catch {
      return null;
    }
  },

  save(tokens: AccessTokenResponse) {
    write(ACCESS_TOKEN_KEY, tokens.accessToken);
    write(REFRESH_TOKEN_KEY, tokens.refreshToken);

    const expiresAt = Date.now() + tokens.expiresIn * 1000;

    write(EXPIRES_AT_KEY, String(expiresAt));
  },
};
// function read (key: string): string | null {
//     try{
//         return localStorage.getItem(key);

//     } catch{
//         return null;
//     }

// }

function write(key: string, value: string | null | undefined) {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    return null;
  }
}
