import ENV from "./env";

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

export const MondayBoardByIdQuery = (id: string, cursor: string = "null") => `
query {
  boards(ids: [${id}]) {
    id
    name
    columns {
      title
      id
    }
    items_count
    items_page(limit: 200,cursor: ${cursor}) {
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
              id,
			  name,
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
