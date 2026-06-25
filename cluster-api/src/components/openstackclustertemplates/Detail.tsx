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
import { OpenStackClusterTemplate } from '../../resources/openstackclustertemplate';
import { useCapiApiVersion } from '../../utils/capiVersion';

type TemplateNode = { kubeObject: OpenStackClusterTemplate };

export function OpenStackClusterTemplateDetail({ node }: { node?: TemplateNode }) {
  const { name: nameParam, namespace: namespaceParam } = useParams<{
    name: string;
    namespace: string;
  }>();
  const crName = nameParam || node?.kubeObject?.metadata?.name;
  const namespace = namespaceParam || node?.kubeObject?.metadata?.namespace;
  if (!crName) return <EmptyContent color="error">Missing resource name</EmptyContent>;
  return (
    <DetailContent
      crName={crName}
      namespace={namespace}
      crdName={OpenStackClusterTemplate.crdName}
    />
  );
}

interface DetailProps {
  crName: string;
  namespace?: string;
  crdName: string;
}

function DetailContent(props: DetailProps) {
  const apiVersion = useCapiApiVersion(props.crdName, 'v1beta1');
  const Versioned = useMemo(
    () =>
      apiVersion ? OpenStackClusterTemplate.withApiVersion(apiVersion) : OpenStackClusterTemplate,
    [apiVersion]
  );
  if (!apiVersion) return <Loader title="Detecting Cluster API version" />;
  return <DetailWithData {...props} Versioned={Versioned} />;
}

function DetailWithData({
  crName,
  namespace,
  crdName,
  Versioned,
}: DetailProps & { Versioned: typeof OpenStackClusterTemplate }) {
  const [crd] = CustomResourceDefinition.useGet(crdName, undefined);
  const [item, itemError] = Versioned.useGet(crName, namespace ?? undefined);

  if (itemError && !item) {
    return (
      <EmptyContent color="error">
        Error loading OpenStackClusterTemplate {crName}: {itemError?.message}
      </EmptyContent>
    );
  }
  if (!item) return <Loader title="Loading OpenStackClusterTemplate details" />;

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
