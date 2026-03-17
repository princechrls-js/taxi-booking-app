from app.core.settings import settings

# Re-export settings for convenience
# This module serves as an alias if other parts of the code
# import from app.config instead of app.core.settings

PROJECT_NAME = settings.PROJECT_NAME
VERSION = settings.VERSION
API_V1_STR = settings.API_V1_STR
