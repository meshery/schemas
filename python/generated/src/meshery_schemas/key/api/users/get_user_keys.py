from http import HTTPStatus
from typing import Any
from urllib.parse import quote

import httpx

from ... import errors
from ...client import AuthenticatedClient, Client
from ...models.get_user_keys_response_200 import GetUserKeysResponse200
from ...models.get_user_keys_response_401 import GetUserKeysResponse401
from ...models.get_user_keys_response_403_type_0 import GetUserKeysResponse403Type0
from ...models.get_user_keys_response_403_type_1 import GetUserKeysResponse403Type1
from ...types import UNSET, Response, Unset


def _get_kwargs(
    org_id: str,
    *,
    page: int | Unset = UNSET,
    page_size: int | Unset = UNSET,
    pagesize: int | Unset = UNSET,
) -> dict[str, Any]:

    params: dict[str, Any] = {}

    params["page"] = page

    params["pageSize"] = page_size

    params["pagesize"] = pagesize

    params = {k: v for k, v in params.items() if v is not UNSET and v is not None}

    _kwargs: dict[str, Any] = {
        "method": "get",
        "url": "/api/identity/orgs/{org_id}/users/keys".format(
            org_id=quote(str(org_id), safe=""),
        ),
        "params": params,
    }

    return _kwargs


def _parse_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> (
    GetUserKeysResponse200
    | GetUserKeysResponse401
    | GetUserKeysResponse403Type0
    | GetUserKeysResponse403Type1
    | str
    | None
):
    if response.status_code == 200:
        response_200 = GetUserKeysResponse200.from_dict(response.json())

        return response_200

    if response.status_code == 401:
        response_401 = GetUserKeysResponse401.from_dict(response.json())

        return response_401

    if response.status_code == 403:

        def _parse_response_403(
            data: object,
        ) -> GetUserKeysResponse403Type0 | GetUserKeysResponse403Type1:
            try:
                if not isinstance(data, dict):
                    raise TypeError()
                response_403_type_0 = GetUserKeysResponse403Type0.from_dict(data)

                return response_403_type_0
            except (TypeError, ValueError, AttributeError, KeyError):
                pass
            if not isinstance(data, dict):
                raise TypeError()
            response_403_type_1 = GetUserKeysResponse403Type1.from_dict(data)

            return response_403_type_1

        response_403 = _parse_response_403(response.json())

        return response_403

    if response.status_code == 404:
        response_404 = response.text
        return response_404

    if response.status_code == 500:
        response_500 = response.text
        return response_500

    if client.raise_on_unexpected_status:
        raise errors.UnexpectedStatus(response.status_code, response.content)
    else:
        return None


def _build_response(
    *, client: AuthenticatedClient | Client, response: httpx.Response
) -> Response[
    GetUserKeysResponse200
    | GetUserKeysResponse401
    | GetUserKeysResponse403Type0
    | GetUserKeysResponse403Type1
    | str
]:
    return Response(
        status_code=HTTPStatus(response.status_code),
        content=response.content,
        headers=response.headers,
        parsed=_parse_response(client=client, response=response),
    )


def sync_detailed(
    org_id: str,
    *,
    client: AuthenticatedClient | Client,
    page: int | Unset = UNSET,
    page_size: int | Unset = UNSET,
    pagesize: int | Unset = UNSET,
) -> Response[
    GetUserKeysResponse200
    | GetUserKeysResponse401
    | GetUserKeysResponse403Type0
    | GetUserKeysResponse403Type1
    | str
]:
    """Get User Keys

     Get all keys based on roles assigned to user. An `orgId` of `all` reads every organization and needs
    View All Organizations; from anyone else it answers 403 with the `AllOrganizationsScopeRefusedError`
    body. A 403 with a `MeshkitError` body is a permission refusal, such as a keychain-scoped token that
    may not make the call.

    Args:
        org_id (str): An organization ID, or `all` for every organization at once. Only a holder
            of View All Organizations may send `all`; anyone else is answered 403 with the
            `AllOrganizationsScopeRefusedError` body.
        page (int | Unset):
        page_size (int | Unset):
        pagesize (int | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[GetUserKeysResponse200 | GetUserKeysResponse401 | GetUserKeysResponse403Type0 | GetUserKeysResponse403Type1 | str]
    """

    kwargs = _get_kwargs(
        org_id=org_id,
        page=page,
        page_size=page_size,
        pagesize=pagesize,
    )

    response = client.get_httpx_client().request(
        **kwargs,
    )

    return _build_response(client=client, response=response)


def sync(
    org_id: str,
    *,
    client: AuthenticatedClient | Client,
    page: int | Unset = UNSET,
    page_size: int | Unset = UNSET,
    pagesize: int | Unset = UNSET,
) -> (
    GetUserKeysResponse200
    | GetUserKeysResponse401
    | GetUserKeysResponse403Type0
    | GetUserKeysResponse403Type1
    | str
    | None
):
    """Get User Keys

     Get all keys based on roles assigned to user. An `orgId` of `all` reads every organization and needs
    View All Organizations; from anyone else it answers 403 with the `AllOrganizationsScopeRefusedError`
    body. A 403 with a `MeshkitError` body is a permission refusal, such as a keychain-scoped token that
    may not make the call.

    Args:
        org_id (str): An organization ID, or `all` for every organization at once. Only a holder
            of View All Organizations may send `all`; anyone else is answered 403 with the
            `AllOrganizationsScopeRefusedError` body.
        page (int | Unset):
        page_size (int | Unset):
        pagesize (int | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        GetUserKeysResponse200 | GetUserKeysResponse401 | GetUserKeysResponse403Type0 | GetUserKeysResponse403Type1 | str
    """

    return sync_detailed(
        org_id=org_id,
        client=client,
        page=page,
        page_size=page_size,
        pagesize=pagesize,
    ).parsed


async def asyncio_detailed(
    org_id: str,
    *,
    client: AuthenticatedClient | Client,
    page: int | Unset = UNSET,
    page_size: int | Unset = UNSET,
    pagesize: int | Unset = UNSET,
) -> Response[
    GetUserKeysResponse200
    | GetUserKeysResponse401
    | GetUserKeysResponse403Type0
    | GetUserKeysResponse403Type1
    | str
]:
    """Get User Keys

     Get all keys based on roles assigned to user. An `orgId` of `all` reads every organization and needs
    View All Organizations; from anyone else it answers 403 with the `AllOrganizationsScopeRefusedError`
    body. A 403 with a `MeshkitError` body is a permission refusal, such as a keychain-scoped token that
    may not make the call.

    Args:
        org_id (str): An organization ID, or `all` for every organization at once. Only a holder
            of View All Organizations may send `all`; anyone else is answered 403 with the
            `AllOrganizationsScopeRefusedError` body.
        page (int | Unset):
        page_size (int | Unset):
        pagesize (int | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        Response[GetUserKeysResponse200 | GetUserKeysResponse401 | GetUserKeysResponse403Type0 | GetUserKeysResponse403Type1 | str]
    """

    kwargs = _get_kwargs(
        org_id=org_id,
        page=page,
        page_size=page_size,
        pagesize=pagesize,
    )

    response = await client.get_async_httpx_client().request(**kwargs)

    return _build_response(client=client, response=response)


async def asyncio(
    org_id: str,
    *,
    client: AuthenticatedClient | Client,
    page: int | Unset = UNSET,
    page_size: int | Unset = UNSET,
    pagesize: int | Unset = UNSET,
) -> (
    GetUserKeysResponse200
    | GetUserKeysResponse401
    | GetUserKeysResponse403Type0
    | GetUserKeysResponse403Type1
    | str
    | None
):
    """Get User Keys

     Get all keys based on roles assigned to user. An `orgId` of `all` reads every organization and needs
    View All Organizations; from anyone else it answers 403 with the `AllOrganizationsScopeRefusedError`
    body. A 403 with a `MeshkitError` body is a permission refusal, such as a keychain-scoped token that
    may not make the call.

    Args:
        org_id (str): An organization ID, or `all` for every organization at once. Only a holder
            of View All Organizations may send `all`; anyone else is answered 403 with the
            `AllOrganizationsScopeRefusedError` body.
        page (int | Unset):
        page_size (int | Unset):
        pagesize (int | Unset):

    Raises:
        errors.UnexpectedStatus: If the server returns an undocumented status code and Client.raise_on_unexpected_status is True.
        httpx.TimeoutException: If the request takes longer than Client.timeout.

    Returns:
        GetUserKeysResponse200 | GetUserKeysResponse401 | GetUserKeysResponse403Type0 | GetUserKeysResponse403Type1 | str
    """

    return (
        await asyncio_detailed(
            org_id=org_id,
            client=client,
            page=page,
            page_size=page_size,
            pagesize=pagesize,
        )
    ).parsed
