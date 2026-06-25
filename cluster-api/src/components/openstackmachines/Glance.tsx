import { StatusLabel } from '@kinvolk/headlamp-plugin/lib/components/common';
import { GraphNode } from '@kinvolk/headlamp-plugin/lib/components/resourceMap/graph/graphModel';
import { Box } from '@mui/system';
import { OpenStackMachine } from '../../resources/openstackmachine';

/**
 * Renders a brief "glance" summary for an OpenStackMachine on the map.
 * Displays readiness, instance state, flavor, internal IP, and any failure reason.
 *
 * @param props - Component properties.
 * @param props.node - The map node containing the resource.
 */
export function OpenStackMachineGlance({ node }: { node: GraphNode }) {
  const kubeObject = node?.kubeObject;
  if (!kubeObject || kubeObject.kind !== OpenStackMachine.kind || !kubeObject.jsonData) {
    return null;
  }

  const osm = kubeObject as OpenStackMachine;
  const spec = osm.spec ?? {};
  const status = osm.status ?? {};

  const flavor = spec.flavor ?? spec.flavorID;
  const internalIP = status.addresses?.find(a => a.type === 'InternalIP')?.address;

  return (
    <Box
      display="flex"
      gap={1}
      alignItems="center"
      mt={2}
      flexWrap="wrap"
      key="openstackmachine-glance"
    >
      <StatusLabel status={status.ready ? 'success' : 'warning'}>
        {status.ready ? 'Ready' : 'Not Ready'}
      </StatusLabel>
      {status.instanceState && (
        <StatusLabel status="">{`State: ${status.instanceState}`}</StatusLabel>
      )}
      {flavor && <StatusLabel status="">{`Flavor: ${flavor}`}</StatusLabel>}
      {internalIP && <StatusLabel status="">{`IP: ${internalIP}`}</StatusLabel>}
      {status.failureReason && <StatusLabel status="error">{status.failureReason}</StatusLabel>}
    </Box>
  );
}
