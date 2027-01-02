from __future__ import annotations

from collections.abc import Mapping
from typing import TYPE_CHECKING, Any, Self, TypeVar, cast

from attrs import define as _attrs_define

from ..models.get_user_keys_response_403_type_0_severity import (
    GetUserKeysResponse403Type0Severity,
)
from ..types import UNSET, Unset

if TYPE_CHECKING:
    from ..models.get_user_keys_response_403_type_0_plan_requirement import (
        GetUserKeysResponse403Type0PlanRequirement,
    )


T = TypeVar("T", bound="GetUserKeysResponse403Type0")


@_attrs_define
class GetUserKeysResponse403Type0:
    """A MeshKit error answered as a JSON body. `error` is the sentence the caller is shown; MeshKit's long description is
    never serialized. Use the `MeshkitError400`, `MeshkitError401`, `MeshkitError403`, `MeshkitError404`,
    `MeshkitError409`, `MeshkitError429`, `MeshkitError500` and `MeshkitError502` responses for an operation whose
    server answers its refusals this way.

        Attributes:
            error (str): The sentence the caller is shown.
            code (str | Unset): MeshKit error code, a component-scoped identifier allocated by the emitting service (e.g.
                `<component>-<number>`); it is not a stable part of this contract. Omitted for an error that is not a MeshKit
                error.
            severity (GetUserKeysResponse403Type0Severity | Unset): MeshKit severity name. Omitted when MeshKit reports
                none.
            probable_cause (list[str] | Unset): MeshKit's probable causes of the error.
            suggested_remediation (list[str] | Unset): MeshKit's suggested remediations for the error.
            plan_requirement (GetUserKeysResponse403Type0PlanRequirement | Unset): The call needs a feature or a plan that
                the acting organization's subscription does not include. Present only on a refusal whose cause is the plan,
                never on a permission refusal. Nothing was done by the request; the same call succeeds once the organization is
                on one of `eligiblePlans`.
    """

    error: str
    code: str | Unset = UNSET
    severity: GetUserKeysResponse403Type0Severity | Unset = UNSET
    probable_cause: list[str] | Unset = UNSET
    suggested_remediation: list[str] | Unset = UNSET
    plan_requirement: GetUserKeysResponse403Type0PlanRequirement | Unset = UNSET

    def to_dict(self) -> dict[str, Any]:
        error = self.error

        code = self.code

        severity: str | Unset = UNSET
        if not isinstance(self.severity, Unset):
            severity = self.severity.value

        probable_cause: list[str] | Unset = UNSET
        if not isinstance(self.probable_cause, Unset):
            probable_cause = self.probable_cause

        suggested_remediation: list[str] | Unset = UNSET
        if not isinstance(self.suggested_remediation, Unset):
            suggested_remediation = self.suggested_remediation

        plan_requirement: dict[str, Any] | Unset = UNSET
        if not isinstance(self.plan_requirement, Unset):
            plan_requirement = self.plan_requirement.to_dict()

        field_dict: dict[str, Any] = {}

        field_dict.update(
            {
                "error": error,
            }
        )
        if code is not UNSET:
            field_dict["code"] = code
        if severity is not UNSET:
            field_dict["severity"] = severity
        if probable_cause is not UNSET:
            field_dict["probableCause"] = probable_cause
        if suggested_remediation is not UNSET:
            field_dict["suggestedRemediation"] = suggested_remediation
        if plan_requirement is not UNSET:
            field_dict["planRequirement"] = plan_requirement

        return field_dict

    @classmethod
    def from_dict(cls, src_dict: Mapping[str, Any]) -> Self:
        from ..models.get_user_keys_response_403_type_0_plan_requirement import (
            GetUserKeysResponse403Type0PlanRequirement,
        )

        d = dict(src_dict)
        error = d.pop("error")

        code = d.pop("code", UNSET)

        _severity = d.pop("severity", UNSET)
        severity: GetUserKeysResponse403Type0Severity | Unset
        if isinstance(_severity, Unset):
            severity = UNSET
        else:
            severity = GetUserKeysResponse403Type0Severity(_severity)

        probable_cause = cast(list[str], d.pop("probableCause", UNSET))

        suggested_remediation = cast(list[str], d.pop("suggestedRemediation", UNSET))

        _plan_requirement = d.pop("planRequirement", UNSET)
        plan_requirement: GetUserKeysResponse403Type0PlanRequirement | Unset
        if isinstance(_plan_requirement, Unset):
            plan_requirement = UNSET
        else:
            plan_requirement = GetUserKeysResponse403Type0PlanRequirement.from_dict(
                _plan_requirement
            )

        get_user_keys_response_403_type_0 = cls(
            error=error,
            code=code,
            severity=severity,
            probable_cause=probable_cause,
            suggested_remediation=suggested_remediation,
            plan_requirement=plan_requirement,
        )

        return get_user_keys_response_403_type_0
