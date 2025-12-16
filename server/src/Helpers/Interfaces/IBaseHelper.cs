using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using src.Dtos.Responses;

namespace src.Helpers.Interfaces
{
    public interface IBaseHelper<TEntity, TDto> where TEntity : class where TDto : class
    {
        Task<PagedResultDto<TDto>> GetAllAsync(int page, int pageSize);
        Task<TDto> GetByIdAsync(Guid id);
        Task DeleteAsync(Guid id);
    }
}