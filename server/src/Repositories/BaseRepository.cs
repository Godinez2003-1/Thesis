using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using src.Data;
using src.Dtos.Responses;
using src.Repositories.Interfaces;

namespace src.Repositories
{
    public abstract class BaseRepository
    {
        protected readonly OptiSchedDbContext _context;
        public BaseRepository(OptiSchedDbContext context)
        {
            _context = context;
        }
    }
}