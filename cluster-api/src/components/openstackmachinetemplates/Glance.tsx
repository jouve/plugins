import { StatusLabel } from '@kinvolk/headlamp-plugin/lib/components/common';
import { GraphNode } from '@kinvolk/headlamp-plugin/lib/components/resourceMap/graph/graphModel';
import { Box } from '@mui/system';
import { OpenStackMachineTemplate } from '../../resources/openstackmachinetemplate';

/**
 * Renders a brief "glance" summary for an OpenStackMachineTemplate on the map.
 * Displays the template flavor and a count of template labels.
 *
 * @param props - Component properties.
 * @param props.node - The map node containing the resource.
 */
export function OpenStackMachineTemplateGlance({ node }: { node: GraphNode }) {
  const kubeObject = node?.kubeObject;
  if (!kubeObject || kubeObject.kind !== OpenStackMachineTemplate.kind || !kubeObject.jsonData) {
    return null;
  }

  const tpl = kubeObject as OpenStackMachineTemplate;
  const flavor = tpl.templateFlavor;
  const labelCount = tpl.templateMetadata?.labels
    ? Object.keys(tpl.templateMetadata.labels).length
    : 0;

  return (
    <Box
      display="flex"
      gap={1}
      alignItems="center"
      mt={2}
      flexWrap="wrap"
      key="openstackmachinetpl-glance"
    >
      <StatusLabel status="">Template</StatusLabel>
      {flavor && <StatusLabel status="">{`Flavor: ${flavor}`}</StatusLabel>}
      {labelCount > 0 && <StatusLabel status="">{`Labels: ${labelCount}`}</StatusLabel>}
    </Box>
  );
}
