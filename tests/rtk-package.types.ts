// A consumer must be able to index the published map with any public endpoint key.
import { cloudApi, endpointAuthRequirements as cloudAuth } from "@meshery/schemas/cloudApi";
import { mesheryApi, endpointAuthRequirements as mesheryAuth } from "@meshery/schemas/mesheryApi";

declare const cloudKey: keyof typeof cloudApi.endpoints;
declare const mesheryKey: keyof typeof mesheryApi.endpoints;
cloudAuth[cloudKey] satisfies boolean;
mesheryAuth[mesheryKey] satisfies boolean;
