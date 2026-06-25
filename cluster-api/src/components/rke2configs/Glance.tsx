import { StatusLabel } from '@kinvolk/headlamp-plugin/lib/components/common';
import { GraphNode } from '@kinvolk/headlamp-plugin/lib/components/resourceMap/graph/graphModel';
import { Box } from '@mui/system';
import { getCondition } from '../../resources/common';
import { RKE2Config } from '../../resources/rke2config';

/**
 * Renders a brief "glance" summary for an RKE2Config on the map.
 * Displays readiness (Unknown when neither status.ready nor a Ready condition is set) and the data secret.
 *
 * @param props - Component properties.
 * @param props.node - The map node containing the resource.
 */
export function RKE2ConfigGlance({ node }: { node: GraphNode }) {
  const kubeObject = node?.kubeObject;
  if (!kubeObject || kubeObject.kind !== RKE2Config.kind || !kubeObject.jsonData) {
    return null;
  }

  const rc = kubeObject as RKE2Config;
  const readyBool = rc.status?.ready;
  const dataSecret = rc.status?.dataSecretName;
  const readyCondition = getCondition(rc.conditions, 'Ready');
  const isReady = readyBool === true || readyCondition?.status === 'True';
  const readyKnown = typeof readyBool === 'boolean' || !!readyCondition;

  return (
    <Box display="flex" gap={1} alignItems="center" mt={2} flexWrap="wrap" key="rke2config-glance">
      {readyKnown ? (
        <StatusLabel status={isReady ? 'success' : 'error'}>
          {isReady ? 'Ready' : 'Not Ready'}
        </StatusLabel>
      ) : (
        <StatusLabel status="warning">Unknown</StatusLabel>
      )}
      {dataSecret && <StatusLabel status="">{`Secret: ${dataSecret}`}</StatusLabel>}
    </Box>
  );
}
