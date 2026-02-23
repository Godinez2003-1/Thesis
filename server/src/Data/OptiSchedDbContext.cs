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

            modelBuilder.Entity<Staff>()
                .HasIndex(s => s.Email)
                .IsUnique()
                .HasFilter("[DeletedAt] IS NULL");

            modelBuilder.Entity<Station>()
                .HasIndex(s => s.StationName)
                .IsUnique()
                .HasFilter("[DeletedAt] IS NULL");

            modelBuilder.Entity<Assignment>()
                .HasIndex(a => a.Position)
                .IsUnique()
                .HasFilter("[DeletedAt] IS NULL");

            var converter = new ValueConverter<TimeOnly, TimeSpan>(
                v => v.ToTimeSpan(),       
                v => TimeOnly.FromTimeSpan(v) 
            );

            modelBuilder.Entity<Shift>(entity =>
            {
                entity.Property(e => e.TimeIn).HasConversion(converter).HasColumnType("time");
                entity.Property(e => e.TimeOut).HasConversion(converter).HasColumnType("time");
                entity.Property(e => e.BreakStart).HasConversion(converter).HasColumnType("time");
                entity.Property(e => e.BreakEnd).HasConversion(converter).HasColumnType("time");
            });
            
            // Schedule → ScheduleDetails
            modelBuilder.Entity<Schedule>()
                .HasMany(s => s.ScheduleDetails)
                .WithOne(sd => sd.Schedule)
                .HasForeignKey(sd => sd.ScheduleId)
                .OnDelete(DeleteBehavior.Cascade); // only this cascade

            // Staff -> ScheduleDetails
            modelBuilder.Entity<ScheduleDetail>()
                .HasOne(sd => sd.Staff)
                .WithMany() 
                .HasForeignKey(sd => sd.StaffId)
                .OnDelete(DeleteBehavior.Restrict);

            // Shift -> ScheduleDetails
            modelBuilder.Entity<ScheduleDetail>()
                .HasOne(sd => sd.Shift)
                .WithMany()
                .HasForeignKey(sd => sd.ShiftId)
                .OnDelete(DeleteBehavior.Restrict);

            // Station -> ScheduleDetails
            modelBuilder.Entity<ScheduleDetail>()
                .HasOne(sd => sd.Station)
                .WithMany()
                .HasForeignKey(sd => sd.StationId)
                .OnDelete(DeleteBehavior.Restrict);

            // Task -> ScheduleDetails
            modelBuilder.Entity<ScheduleDetail>()
                .HasOne(sd => sd.Task)
                .WithMany()
                .HasForeignKey(sd => sd.TaskId)
                .OnDelete(DeleteBehavior.Restrict);      
        }
    }
}