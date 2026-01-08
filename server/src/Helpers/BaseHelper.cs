using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using AutoMapper;
using src.Dtos.Responses;
using src.Helpers.Interfaces;
using src.Repositories.Interfaces;

namespace src.Helpers
{
    public abstract class BaseHelper
    {
        protected readonly IMapper _mapper;
        public BaseHelper(IMapper mapper)
        {
            _mapper = mapper;
        }
    }
}