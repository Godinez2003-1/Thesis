using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using src.Entities;

namespace src.Data
{
    public class OptiSchedDbContext : DbContext
    {
        public OptiSchedDbContext(DbContextOptions<OptiSchedDbContext> options) : base(options)
        {

        }

        public DbSet<Staff> Staffs { get; set; }
    }
}