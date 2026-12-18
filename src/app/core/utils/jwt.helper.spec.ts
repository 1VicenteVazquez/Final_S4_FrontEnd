import { JwtHelper } from './jwt.helper';

describe('JwtHelper', () => {
  const tokenConExpiracion = (exp: number): string =>
    `header.${btoa(JSON.stringify({ sub: 'prueba', roles: ['ROLE_USER'], exp }))}.signature`;

  it('decodifica el sujeto y los roles del token', () => {
    const payload = JwtHelper.decodeToken(tokenConExpiracion(2_000_000_000));

    expect(payload?.sub).toBe('prueba');
    expect(payload?.roles).toEqual(['ROLE_USER']);
  });

  it('considera expirado un token vencido o sin expiración válida', () => {
    expect(JwtHelper.isTokenExpired(tokenConExpiracion(1))).toBeTrue();
    expect(JwtHelper.isTokenExpired('token-malformado')).toBeTrue();
  });

  it('considera vigente un token con expiración futura', () => {
    const exp = Math.floor(Date.now() / 1000) + 60;
    expect(JwtHelper.isTokenExpired(tokenConExpiracion(exp))).toBeFalse();
  });
});
