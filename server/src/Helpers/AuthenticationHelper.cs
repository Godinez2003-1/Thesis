using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using Microsoft.AspNetCore.Identity;
using src.Dtos;
using src.Entities;
using src.Helpers.Interfaces;
using src.Repositories.Interfaces;
using src.Utilities;

namespace src.Helpers
{
    public class AuthenticationHelper : BaseHelper, IAuthenticationHelper
    {
        readonly JWTProvider _jwtProvider;
        readonly CookieProvider _cookieProvider;
        readonly IAuthenticationRepository _authenticationRepository;
        public AuthenticationHelper(IMapper mapper, JWTProvider jwtProvider, CookieProvider cookieProvider, IAuthenticationRepository authenticationRepository) : base(mapper)
        {
            _jwtProvider = jwtProvider;
            _cookieProvider = cookieProvider;
            _authenticationRepository = authenticationRepository;
        }

        public async Task LoginASync(LoginDto dto)
        {
            var hasher = new PasswordHasher<Staff>();
            var staff = await _authenticationRepository.GetUserByUsername(dto) ?? throw new Exception("Invalid username or password");

            // var isPasswordValid = hasher.VerifyHashedPassword(staff, staff.Password, dto.Password) != PasswordVerificationResult.Failed;
            var isPasswordValid = staff.Password == dto.Password;
            if (isPasswordValid == false) throw new Exception("Invalid username or password");

            var token = _jwtProvider.GenerateJwtToken(staff.StaffId.ToString(), staff.Username, staff.Email, staff.Role.ToString());

            _cookieProvider.SetTokenCookie(token);
        }

        public string Get()
        {
            return _cookieProvider.GetTokenCookie();
        }
    }
}