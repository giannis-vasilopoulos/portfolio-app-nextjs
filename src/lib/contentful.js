import { createClient } from 'contentful';

const client = createClient({
  space: process.env.CONTENTFUL_SPACE_ID,
  accessToken: process.env.CONTENTFUL_ACCESS_TOKEN,
  environment: process.env.CONTENTFUL_ENVIRONMENT ?? 'master',
});

const previewClient = createClient({
  space: process.env.CONTENTFUL_SPACE_ID,
  accessToken: process.env.CONTENTFUL_PREVIEW_ACCESS_TOKEN,
  host: 'preview.contentful.com',
  environment: process.env.CONTENTFUL_ENVIRONMENT ?? 'master',
});

const getClient = (preview) => (preview ? previewClient : client);

export async function getHome(preview) {
  const homeEntry = await getClient(preview).getEntry('58ppMOLWSXPqYq15pVNXee');
  return homeEntry.fields;
}

export async function getFooter(name) {
  const entry = await getClient(false).getEntries({
    content_type: 'footer',
    'fields.footerName': name,
  });
  return entry?.items?.map((item) => item.fields)[0];
}

export async function getMenu(menu) {
  const menuEntry = await getClient(false).getEntries({
    content_type: 'menu',
    'fields.menuName': menu,
  });
  return menuEntry?.items?.map((item) => item.fields)[0];
}
