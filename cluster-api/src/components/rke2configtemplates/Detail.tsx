import {
  DetailsGrid,
  EmptyContent,
  Link,
  Loader,
  type NameValueTableRow,
} from '@kinvolk/headlamp-plugin/lib/components/common';
import CustomResourceDefinition from '@kinvolk/headlamp-plugin/lib/k8s/crd';
import { Typography } from '@mui/material';
import { useMemo } from 'react';
import { useParams } from 'react-router';
import { RKE2ConfigTemplate } from '../../resources/rke2configtemplate';
import { useCapiApiVersion } from '../../utils/capiVersion';

type RKE2ConfigTemplateNode = { kubeObject: RKE2ConfigTemplate };

export function RKE2ConfigTemplateDetail({ node }: { node?: RKE2ConfigTemplateNode }) {
  const { name: nameParam, namespace: namespaceParam } = useParams<{
    name: string;
    namespace: string;
  }>();
  const crName = nameParam || node?.kubeObject?.metadata?.name;
  const namespace = namespaceParam || node?.kubeObject?.metadata?.namespace;
  if (!crName) return <EmptyContent color="error">Missing resource name</EmptyContent>;
  return (
    <RKE2ConfigTemplateDetailContent
      crName={crName}
      namespace={namespace}
      crdName={RKE2ConfigTemplate.crdName}
    />
  );
}

interface DetailProps {
  crName: string;
  namespace?: string;
  crdName: string;
}

function RKE2ConfigTemplateDetailContent(props: DetailProps) {
  const apiVersion = useCapiApiVersion(props.crdName, 'v1beta1');
  const Versioned = useMemo(
    () => (apiVersion ? RKE2ConfigTemplate.withApiVersion(apiVersion) : RKE2ConfigTemplate),
    [apiVersion]
  );
  if (!apiVersion) return <Loader title="Detecting Cluster API version" />;
  return <RKE2ConfigTemplateDetailWithData {...props} Versioned={Versioned} />;
}

function RKE2ConfigTemplateDetailWithData({
  crName,
  namespace,
  crdName,
  Versioned,
}: DetailProps & { Versioned: typeof RKE2ConfigTemplate }) {
  const [crd] = CustomResourceDefinition.useGet(crdName, undefined);
  const [item, itemError] = Versioned.useGet(crName, namespace ?? undefined);

  if (itemError && !item) {
    return (
      <EmptyContent color="error">
        Error loading RKE2ConfigTemplate {crName}: {itemError?.message}
      </EmptyContent>
    );
  }
  if (!item) return <Loader title="Loading RKE2ConfigTemplate details" />;

  const templateMeta = item.templateMetadata;

  const extraInfo: NameValueTableRow[] = [
    {
      name: 'Definition',
      value: (
        <Link routeName="crd" params={{ name: crdName }}>
          {crdName}
        </Link>
      ),
      hide: !crd,
    },
    {
      name: 'Cluster',
      value: item.metadata?.labels?.['cluster.x-k8s.io/cluster-name'] ?? '-',
    },
    ...(templateMeta?.labels && Object.keys(templateMeta.labels).length
      ? [
          {
            name: 'Template Labels',
            value: (
              <Typography component="span">
                {Object.entries(templateMeta.labels)
                  .map(([k, v]) => `${k}=${v}`)
                  .join(', ')}
              </Typography>
            ),
          },
        ]
      : []),
  ];

  return (
    <DetailsGrid
      resourceType={Versioned}
      withEvents
      name={crName}
      namespace={namespace ?? undefined}
      extraInfo={() => extraInfo}
    />
  );
}
