import ENV from "./env";

export const ChangeColumnValueMutation = `
mutation ChangeColumnValue($boardId: ID!, $itemId: ID!, $columnId: String!, $value: String!) {
  change_simple_column_value(
    board_id: $boardId
    item_id: $itemId
    column_id: $columnId
    value: $value
  ) {
    id
  }
}`;

export const ItemUpdatesQuery = `
query GetItemUpdates($itemId: ID!, $limit: Int!, $page: Int) {
  items(ids: [$itemId]) {
    updates(limit: $limit, page: $page) {
      id
      body
      text_body
      created_at
      creator {
        id
        name
      }
      replies {
        id
        body
        text_body
        created_at
        creator {
          id
          name
        }
      }
    }
  }
}`;

export const BoardUsersQuery = `
query GetBoardUsers($boardId: ID!) {
  boards(ids: [$boardId]) {
    subscribers {
      id
      name
    }
  }
}`;

export const CreateUpdateMutation = `
mutation CreateUpdate($itemId: ID!, $body: String!, $parentId: ID, $mentionsList: [UpdateMention]) {
  create_update(item_id: $itemId, body: $body, parent_id: $parentId, mentions_list: $mentionsList) {
    id
  }
}`;

export const CreateUpdateReplyMutation = `
mutation CreateUpdateReply($itemId: ID!, $body: String!, $parentId: ID!, $mentionsList: [UpdateMention]) {
  create_update(item_id: $itemId, body: $body, parent_id: $parentId, mentions_list: $mentionsList) {
    id
  }
}`;

export const MeQuery = `
query {
  me {
    id
    name
  }
}`;

export const MondayBoardsQuery = `
query {
  boards(limit:${ENV.MONDAY_BOARD_LIMIT}) {
    id
	  name
    description
    permissions
    groups {
     title
    }
  }
}`;

export const MondayBoardByIdQuery = (withCursor: boolean) => `
  query GetBoard($id: ID!, $limit: Int!${withCursor ? ", $cursor: String!" : ""}) {
    boards(ids: [$id]) {
      id
      name
      columns {
        title
        id
      }
      items_count
      items_page(limit: $limit ${withCursor ? ", cursor: $cursor" : ""}) {
        cursor
        items {
          id
          name
          created_at
          column_values {
            type
            column {
              title
              id
              settings
            }
            ... on StatusValue {
              label
              is_done
              text
            }
            ... on PersonValue {
              person_id
              text
            }
            ... on PeopleValue {
              persons_and_teams {
                id
              }
              text
            }
            ... on BoardRelationValue {
              linked_items {
                id
                name
                column_values {
                  column {
                    title
                    id
                    settings
                  }
                  ... on TimelineValue {
                    from
                    to
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`;
