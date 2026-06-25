import { Link, Loader, ResourceListView } from '@kinvolk/headlamp-plugin/lib/components/common';
import { useMemo } from 'react';
import { RKE2ConfigTemplate } from '../../resources/rke2configtemplate';
import { useCapiApiVersion } from '../../utils/capiVersion';

interface RKE2ConfigTemplatesListWithDataProps {
  RKE2ConfigTemplateClass: typeof RKE2ConfigTemplate;
}

function RKE2ConfigTemplatesListWithData({
  RKE2ConfigTemplateClass,
}: RKE2ConfigTemplatesListWithDataProps) {
  return (
    <ResourceListView
      title="RKE2 Config Templates"
      resourceClass={RKE2ConfigTemplateClass}
      columns={[
        'name',
        'namespace',
        {
          id: 'cluster',
          label: 'Cluster',
          getValue: item => item.metadata?.labels?.['cluster.x-k8s.io/cluster-name'] ?? '-',
          render: item => {
            const name = item.metadata?.labels?.['cluster.x-k8s.io/cluster-name'];
            if (!name) return <>—</>;
            return (
              <Link routeName="capicluster" params={{ name, namespace: item.metadata?.namespace }}>
                {name}
              </Link>
            );
          },
        },
        'age',
      ]}
    />
  );
}

export function RKE2ConfigTemplatesList() {
  const version = useCapiApiVersion(RKE2ConfigTemplate.crdName, 'v1beta1');
  const Versioned = useMemo(
    () => (version ? RKE2ConfigTemplate.withApiVersion(version) : RKE2ConfigTemplate),
    [version]
  );
  if (!version) return <Loader title="Detecting Cluster API version" />;
  return <RKE2ConfigTemplatesListWithData RKE2ConfigTemplateClass={Versioned} />;
}
