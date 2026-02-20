using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using src.Entities;

namespace src.Data
{
    public class OptiSchedDbContext : DbContext
    {
        public OptiSchedDbContext(DbContextOptions<OptiSchedDbContext> options) : base(options)
        {

        }

        public DbSet<Staff> Staffs { get; set; }
        public DbSet<Shift> Shifts { get; set; }
        public DbSet<Station> Stations { get; set; }
        public DbSet<Assignment> Assignments { get; set; }
        public DbSet<StaffStation> StaffStations { get; set; }
        public DbSet<ScheduleDetail> ScheduleDetails { get; set; }
        public DbSet<Schedule> Schedules { get; set; }
        public DbSet<RestDay> RestDays { get; set; }

        override protected void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            var converter = new ValueConverter<TimeOnly, TimeSpan>(
                v => v.ToTimeSpan(),       // Save to DB
                v => TimeOnly.FromTimeSpan(v) // Read from DB
            );

            modelBuilder.Entity<Shift>(entity =>
            {
                entity.Property(e => e.TimeIn)
                    .HasConversion(converter)
                    .HasColumnType("time");
                entity.Property(e => e.TimeOut)
                    .HasConversion(converter)
                    .HasColumnType("time");
                entity.Property(e => e.BreakStart)
                    .HasConversion(converter)
                    .HasColumnType("time");
                entity.Property(e => e.BreakEnd)
                    .HasConversion(converter)
                    .HasColumnType("time");
            });
            // Schedule → ScheduleDetails
            modelBuilder.Entity<Schedule>()
                .HasMany(s => s.ScheduleDetails)
                .WithOne(sd => sd.Schedule)
                .HasForeignKey(sd => sd.ScheduleId)
                .OnDelete(DeleteBehavior.Cascade); // only this cascade

            modelBuilder.Entity<ScheduleDetail>(entity =>
            {
                entity.Property(e => e.TimeIn)
                    .HasConversion(converter)
                    .HasColumnType("time");
                entity.Property(e => e.TimeOut)
                    .HasConversion(converter)
                    .HasColumnType("time");
                entity.Property(e => e.BreakStart)
                    .HasConversion(converter)
                    .HasColumnType("time");
                entity.Property(e => e.BreakEnd)
                    .HasConversion(converter)
                    .HasColumnType("time");
            });
        }
    }
}