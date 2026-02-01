using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.Mail;
using System.Threading.Tasks;
using src.Dtos;
using src.Services.Interfaces;

namespace src.Services
{
    public class EmailService : IEmailService
    {
        readonly EmailSettings _emailSettings;
        public EmailService(EmailSettings emailSettings)
        {
            _emailSettings = emailSettings;
        }

        public async Task SendEmailAsync(string toEmail, string subject, string body)
        {
            try
            {
                // Basic email format validation
                if (!IsValidEmail(toEmail))
                {
                    throw new ArgumentException($"Invalid email address: {toEmail}");
                }

                var message = new MailMessage();
                message.From = new MailAddress(_emailSettings.SenderEmail, _emailSettings.SenderName);
                message.To.Add(toEmail);
                message.Subject = subject;
                message.Body = body;
                message.IsBodyHtml = true;

                using var client = new SmtpClient(_emailSettings.SmtpServer, _emailSettings.Port);
                client.UseDefaultCredentials = false;
                client.Credentials = new NetworkCredential(_emailSettings.Username, _emailSettings.Password);
                client.EnableSsl = true;
                client.Timeout = 10000;

                // Use SendAsync for non-blocking operation and better timeout handling
                await client.SendMailAsync(message);
            }
            catch (ArgumentException ex)
            {
                // Invalid email format
                Console.WriteLine($"Invalid email address: {ex.Message}");
                throw;
            }
            catch (SmtpFailedRecipientException ex)
            {
                // Specific exception for recipient failures
                Console.WriteLine($"Failed to send to recipient {toEmail}: {ex.Message}");
                // Handle retry logic or log for investigation
                throw;
            }
            catch (SmtpException ex)
            {
                // General SMTP exceptions
                Console.WriteLine($"SMTP error: {ex.Message}, StatusCode: {ex.StatusCode}");
                throw;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Email sending failed: {ex.Message}");
                throw;
            }
        }

        private bool IsValidEmail(string email)
        {
            if (string.IsNullOrWhiteSpace(email))
                return false;

            try
            {
                // Use .NET's built-in MailAddress validation
                var addr = new MailAddress(email);
                return addr.Address == email;
            }
            catch
            {
                return false;
            }
        }
    }
}