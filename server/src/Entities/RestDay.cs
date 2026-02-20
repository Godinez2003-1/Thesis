using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace src.Entities
{
    public class RestDay
    {
        public Guid RestDayId { get; set; }
        public DateTime RestDayDate { get; set; }
        public Guid StaffId { get; set; }
        public Staff Staff { get; set; } = default!;
    }
}