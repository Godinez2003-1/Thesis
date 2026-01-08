using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;

namespace src.Entities
{

    [Index(nameof(StationName), IsUnique = true)]
    public class Station
    {
        public Guid StationId { get; set; }
        public string StationName { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public List<Assignment> Assignments { get; set; } = new List<Assignment>();
    }
}