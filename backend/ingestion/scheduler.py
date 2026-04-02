from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger
from services.whale_service import process_new_transactions
from services.price_service import update_price_cache
from services.alert_service import check_and_fire_alerts
from config import settings
import logging

logger = logging.getLogger(__name__)
scheduler = AsyncIOScheduler()


async def start_scheduler():
    """Register all polling jobs and start the scheduler."""

    # Job 1: Fetch new whale transactions every 30s
    scheduler.add_job(
        process_new_transactions,
        trigger=IntervalTrigger(seconds=settings.POLL_INTERVAL_SECONDS),
        id="whale_poll",
        name="Whale Transaction Poller",
        replace_existing=True,
        max_instances=1,
    )

    # Job 2: Update price cache every 60s
    scheduler.add_job(
        update_price_cache,
        trigger=IntervalTrigger(seconds=60),
        id="price_poll",
        name="Price Cache Updater",
        replace_existing=True,
        max_instances=1,
    )

    # Job 3: Check alert conditions every 45s
    scheduler.add_job(
        check_and_fire_alerts,
        trigger=IntervalTrigger(seconds=45),
        id="alert_check",
        name="Alert Engine",
        replace_existing=True,
        max_instances=1,
    )

    scheduler.start()
    logger.info(
        f"Scheduler started. Polling blockchain every {settings.POLL_INTERVAL_SECONDS}s"
    )
