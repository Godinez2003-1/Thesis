using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace src.Dtos.Responses
{
    public class StationResponseDto
    {
        public Guid StationId { get; set; }
        public string StationName { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }
}