import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const tasksApi = createApi({
  reducerPath: 'tasksApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api',
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Task', 'Comment'],
  endpoints: (builder) => ({
    getTasks: builder.query({
      query: (projectId) => `/tasks?projectId=${projectId}`,
      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'Task', id: _id })), { type: 'Task', id: 'LIST' }]
          : [{ type: 'Task', id: 'LIST' }],
    }),
    // ✅ fetch tasks across all user's projects
    getAllMyTasks: builder.query({
      query: () => '/tasks/all-mine',
      providesTags: ['Task'],
    }),
    getTaskById: builder.query({
      query: (id) => `/tasks/${id}`,
      providesTags: (result, error, id) => [{ type: 'Task', id }],
    }),
    createTask: builder.mutation({
      query: (task) => ({
        url: '/tasks',
        method: 'POST',
        body: task,
      }),
      invalidatesTags: [{ type: 'Task', id: 'LIST' }],
    }),
    updateTask: builder.mutation({
      query: ({ id, ...patch }) => ({
        url: `/tasks/${id}`,
        method: 'PUT',
        body: patch,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Task', id },
        { type: 'Task', id: 'LIST' },
      ],
    }),
    deleteTask: builder.mutation({
      query: (id) => ({
        url: `/tasks/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Task', id: 'LIST' }],
    }),
    moveTask: builder.mutation({
      query: ({ id, column, order }) => ({
        url: `/tasks/${id}/move`,
        method: 'PATCH',
        body: { column, order },
      }),
      // ✅ optimistic update — card moves instantly
      async onQueryStarted({ id, column, order, projectId }, { dispatch, queryFulfilled }) {
        const patchResult = dispatch(
          tasksApi.util.updateQueryData('getTasks', projectId, (draft) => {
            const task = draft.find((t) => t._id === id);
            if (task) {
              task.column = column;
              task.order = order;
            }
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patchResult.undo();
        }
      },
    }),
    getComments: builder.query({
      query: (taskId) => `/comments/${taskId}`,
      providesTags: (result, error, taskId) => [{ type: 'Comment', id: taskId }],
    }),
    addComment: builder.mutation({
      query: ({ taskId, text }) => ({
        url: `/comments/${taskId}`,
        method: 'POST',
        body: { text },
      }),
      invalidatesTags: (result, error, { taskId }) => [{ type: 'Comment', id: taskId }],
    }),
  }),
});

export const {
  useGetTasksQuery,
  useGetAllMyTasksQuery, // ✅ added
  useGetTaskByIdQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
  useMoveTaskMutation,
  useGetCommentsQuery,
  useAddCommentMutation,
} = tasksApi;