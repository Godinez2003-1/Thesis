using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace src.Utilities
{
    public class CookieProvider
    {
        readonly string CookieName = "AuthToken";
        readonly IHttpContextAccessor _httpContextAccessor;
        public CookieProvider(IHttpContextAccessor httpContextAccessor)
        {
            _httpContextAccessor = httpContextAccessor;
        }

        public void SetTokenCookie(string token, int expiresInHours = 1)
        {
            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = false,
                SameSite = SameSiteMode.Lax,
                Expires = DateTime.UtcNow.AddHours(expiresInHours)
            };
            _httpContextAccessor.HttpContext?.Response.Cookies.Append(CookieName, token, cookieOptions);
        }

        public void DeleteTokenCookie()
        {
            _httpContextAccessor.HttpContext?.Response.Cookies.Delete(CookieName);
        }
    }
}