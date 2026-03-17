import logging
import sys
from typing import Optional

def setup_logger(name: str = "uber_api", level: int = logging.INFO) -> logging.Logger:
    """
    Configure and return a centralized logger for the application.
    Structured logging can be added here if needed (e.g., using structlog or json formatting).
    """
    logger = logging.getLogger(name)
    logger.setLevel(level)

    # Check if handlers already exist to avoid duplicate logs in some environments
    if not logger.handlers:
        handler = logging.StreamHandler(sys.stdout)
        handler.setLevel(level)
        
        formatter = logging.Formatter(
            '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
        )
        handler.setFormatter(formatter)
        logger.addHandler(handler)

    return logger

logger = setup_logger()
