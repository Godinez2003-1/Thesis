using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;

namespace src.Entities
{
    [Index(nameof(Position), IsUnique = true)]
    public class Assignment
    {
        public Guid AssignmentId { get; set; }
        public string Position { get; set; } = string.Empty;
        public string SideDuty { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.Now;
        public Guid StationId { get; set; }
        public Station Station { get; set; } = default!;
        public List<Staff> Staffs { get; set; } = new List<Staff>();
    }
}