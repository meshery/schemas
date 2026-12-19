from enum import StrEnum


class GetUserKeysResponse401Severity(StrEnum):
    ALERT = "alert"
    CRITICAL = "critical"
    EMERGENCY = "emergency"
    FATAL = "fatal"

    def __str__(self) -> str:
        return str(self.value)
