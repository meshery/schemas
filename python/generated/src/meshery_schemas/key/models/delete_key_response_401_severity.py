from enum import StrEnum


class DeleteKeyResponse401Severity(StrEnum):
    ALERT = "alert"
    CRITICAL = "critical"
    EMERGENCY = "emergency"
    FATAL = "fatal"

    def __str__(self) -> str:
        return str(self.value)
