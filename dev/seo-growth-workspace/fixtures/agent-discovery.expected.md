| Level | Check | Observed | Consequence |
| --- | --- | --- | --- |
| ok | initialize | 401, resource_metadata https://app.example.com/.well-known/oauth-protected-resource/api/mcp |  |
| ok | metadata resource | https://app.example.com/api/mcp |  |
| Fix next | root well-known | suffixed 200, root 404 | clients that only try the root URL cannot discover sign-in; serve the same metadata there or document a manual client ID |
| ok | PKCE S256 | ["S256"] |  |
| Fix next | dynamic client registration | not advertised | clients that register themselves need a published client ID |
| Fix next | llms.txt links | 2/3 reachable | 404 https://example.com/old-guide |
| Fix next | MCP Registry latest | 1.1.0 → https://app.example.com/api/legacy | directories that mirror the registry point agents elsewhere |
