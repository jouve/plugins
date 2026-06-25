import { Loader, ResourceListView } from '@kinvolk/headlamp-plugin/lib/components/common';
import { useMemo } from 'react';
import { OpenStackMachineTemplate } from '../../resources/openstackmachinetemplate';
import { useCapiApiVersion } from '../../utils/capiVersion';

interface ListWithDataProps {
  TemplateClass: typeof OpenStackMachineTemplate;
}

function OpenStackMachineTemplatesListWithData({ TemplateClass }: ListWithDataProps) {
  return (
    <ResourceListView
      title="OpenStack Machine Templates"
      resourceClass={TemplateClass}
      columns={[
        'name',
        'namespace',
        {
          id: 'flavor',
          label: 'Flavor',
          getValue: item => item.templateFlavor ?? '-',
        },
        'age',
      ]}
    />
  );
}

export function OpenStackMachineTemplatesList() {
  const version = useCapiApiVersion(OpenStackMachineTemplate.crdName, 'v1beta1');
  const Versioned = useMemo(
    () => (version ? OpenStackMachineTemplate.withApiVersion(version) : OpenStackMachineTemplate),
    [version]
  );
  if (!version) return <Loader title="Detecting Cluster API version" />;
  return <OpenStackMachineTemplatesListWithData TemplateClass={Versioned} />;
}
