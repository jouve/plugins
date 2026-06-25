import { Loader, ResourceListView } from '@kinvolk/headlamp-plugin/lib/components/common';
import { useMemo } from 'react';
import { OpenStackClusterTemplate } from '../../resources/openstackclustertemplate';
import { useCapiApiVersion } from '../../utils/capiVersion';

interface ListWithDataProps {
  TemplateClass: typeof OpenStackClusterTemplate;
}

function OpenStackClusterTemplatesListWithData({ TemplateClass }: ListWithDataProps) {
  return (
    <ResourceListView
      title="OpenStack Cluster Templates"
      resourceClass={TemplateClass}
      columns={['name', 'namespace', 'age']}
    />
  );
}

export function OpenStackClusterTemplatesList() {
  const version = useCapiApiVersion(OpenStackClusterTemplate.crdName, 'v1beta1');
  const Versioned = useMemo(
    () => (version ? OpenStackClusterTemplate.withApiVersion(version) : OpenStackClusterTemplate),
    [version]
  );
  if (!version) return <Loader title="Detecting Cluster API version" />;
  return <OpenStackClusterTemplatesListWithData TemplateClass={Versioned} />;
}
