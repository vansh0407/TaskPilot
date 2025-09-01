from django.core.management.base import BaseCommand
from django.db.models import Count, Q
from services.models import ServiceProvider, Booking, ProviderAnalytics

class Command(BaseCommand):
    help = 'Calculates and updates provider analytics scores.'

    def handle(self, *args, **options):
        self.stdout.write("Starting provider analytics calculation...")

        providers = ServiceProvider.objects.all()

        for provider in providers:
            # Get all bookings for the provider
            all_bookings = Booking.objects.filter(provider=provider)
            total_bookings = all_bookings.count()

            # Calculate completion rate
            completed_bookings = all_bookings.filter(status='Completed').count()
            if total_bookings > 0:
                completion_rate = (completed_bookings / total_bookings) * 100
            else:
                completion_rate = 0

            # --- Scoring Algorithm ---
            # This is a simple example. You can make this as complex as you want.
            # Score is based on rating, number of bookings, and completion rate.
            
            # Normalize rating (scale from 1-5 to 0-1)
            rating_score = (provider.rating - 1) / 4 if provider.rating else 0
            
            # Normalize bookings (cap at 50 for this example)
            bookings_score = min(total_bookings / 50, 1.0)
            
            # Normalize completion rate (0-100 to 0-1)
            completion_score = completion_rate / 100

            # Calculate final weighted score (out of 10)
            final_score = (rating_score * 0.5) + (bookings_score * 0.3) + (completion_score * 0.2)
            final_score = round(final_score * 10, 2)

            # Update or create the analytics record for the provider
            ProviderAnalytics.objects.update_or_create(
                provider=provider,
                defaults={
                    'score': final_score,
                    'total_bookings': total_bookings,
                    'completion_rate': round(completion_rate, 2),
                }
            )

            self.stdout.write(self.style.SUCCESS(f"Successfully updated analytics for {provider.name} (Score: {final_score})"))

        self.stdout.write("Analytics calculation complete.")