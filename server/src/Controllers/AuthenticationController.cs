using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using src.Dtos;
using src.Dtos.Responses;
using src.Helpers.Interfaces;
using src.Utilities;

namespace src.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthenticationController : ControllerBase
    {
        readonly IAuthenticationHelper _authenticationHelper;
        public AuthenticationController(IAuthenticationHelper authenticationHelper)
        {
            _authenticationHelper = authenticationHelper;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            await _authenticationHelper.LoginASync(dto);
            return Ok(ApiResponseDto.Success("Login successful"));
        }

        [HttpGet]
        public async Task<IActionResult> Get()
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value; // user ID
            var username = User.Identity?.Name;                            // username
            var email = User.FindFirst(ClaimTypes.Email)?.Value;           // email
            var role = User.FindFirst(ClaimTypes.Role)?.Value;             // role

            return Ok(ApiResponseDto.Success("test", new
            {
                userId,
                username,
                email,
                role
            }));
        }

    }
}