using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Dtos;

namespace src.Helpers.Interfaces
{
    public interface IAuthenticationHelper
    {
        Task LoginASync(LoginDto dto);
        string Get();
    }
}