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
    public abstract class BaseRepository<TEntity> : IBaseRepository<TEntity> where TEntity : class
    {
        protected readonly ILogger<BaseRepository<TEntity>> _logger;
        protected readonly OptiSchedDbContext _context;
        public BaseRepository(OptiSchedDbContext context, ILogger<BaseRepository<TEntity>> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task DeleteAsync(Guid id)
        {
            var entity = await GetByIdAsync(id);

            _context.Set<TEntity>().Remove(entity);
            await _context.SaveChangesAsync();
        }

        public async Task<(IEnumerable<TEntity> entities, int count)> GetAllAsync(int page, int pageSize)
        {
            var query = _context.Set<TEntity>().AsNoTracking();
            var count = await query.CountAsync();

            // var entityType = _context.Model.FindEntityType(typeof(TEntity));
            // var keyName = entityType?.FindPrimaryKey()?.Properties.First().Name;
            // query.OrderBy(e => EF.Property<object>(e, keyName!))
            var entities = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
            return (entities, count);
        }

        public async Task<TEntity> GetByIdAsync(Guid id)
        {
            var entity = await _context.Set<TEntity>().FindAsync(id) ?? throw new KeyNotFoundException("Entity not found?");
            return entity;
        }
    }
}