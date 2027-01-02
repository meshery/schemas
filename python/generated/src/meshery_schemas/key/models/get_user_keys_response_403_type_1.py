from __future__ import annotations

from collections.abc import Mapping
from typing import Any, Self, TypeVar

from attrs import define as _attrs_define

T = TypeVar("T", bound="GetUserKeysResponse403Type1")


@_attrs_define
class GetUserKeysResponse403Type1:
    """Forbidden. The request named the "all" organization scope, which only a holder of View All Organizations may use.
    Nothing was read.

        Attributes:
            message (str): The sentence the caller is shown.
    """

    message: str

    def to_dict(self) -> dict[str, Any]:
        message = self.message

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "message": message,
            }
        )

        return field_dict

    @classmethod
    def from_dict(cls, src_dict: Mapping[str, Any]) -> Self:
        d = dict(src_dict)
        message = d.pop("message")

        get_user_keys_response_403_type_1 = cls(
            message=message,
        )

        return get_user_keys_response_403_type_1
