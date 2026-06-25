import {
  Link,
  Loader,
  ResourceListView,
  StatusLabel,
} from '@kinvolk/headlamp-plugin/lib/components/common';
import { useMemo } from 'react';
import { OpenStackCluster } from '../../resources/openstackcluster';
import { useCapiApiVersion } from '../../utils/capiVersion';

interface ListWithDataProps {
  OpenStackClusterClass: typeof OpenStackCluster;
}

function OpenStackClustersListWithData({ OpenStackClusterClass }: ListWithDataProps) {
  return (
    <ResourceListView
      title="OpenStack Clusters"
      resourceClass={OpenStackClusterClass}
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
        {
          id: 'ready',
          label: 'Ready',
          getValue: item => (item.status?.ready ? 1 : 0),
          render: item => (
            <StatusLabel status={item.status?.ready ? 'success' : 'warning'}>
              {item.status?.ready ? 'True' : 'False'}
            </StatusLabel>
          ),
        },
        {
          id: 'endpoint',
          label: 'Control Plane Endpoint',
          getValue: item => {
            const ep = item.spec?.controlPlaneEndpoint;
            return ep?.host ? (ep.port !== undefined ? `${ep.host}:${ep.port}` : ep.host) : '-';
          },
        },
        'age',
      ]}
    />
  );
}

export function OpenStackClustersList() {
  const version = useCapiApiVersion(OpenStackCluster.crdName, 'v1beta1');
  const Versioned = useMemo(
    () => (version ? OpenStackCluster.withApiVersion(version) : OpenStackCluster),
    [version]
  );
  if (!version) return <Loader title="Detecting Cluster API version" />;
  return <OpenStackClustersListWithData OpenStackClusterClass={Versioned} />;
}
