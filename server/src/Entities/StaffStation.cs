using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace src.Entities
{
    public class StaffStation
    {
        public Guid StaffId { get; set; }
        public Staff Staff { get; set; } = default!;
        public Guid StationId { get; set; }
        public Station Station { get; set; } = default!;
    }
}