using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Dtos.Responses;

namespace src.Repositories.Interfaces
{
    public interface IBaseRepository<TEntity> where TEntity : class
    {
        Task<(IEnumerable<TEntity> entities, int count)> GetAllAsync(int page, int pageSize);
        Task<TEntity> GetByIdAsync(Guid id);
        Task DeleteAsync(Guid id);
    }
}