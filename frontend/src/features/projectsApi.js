import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const projectsApi = createApi({
  reducerPath: 'projectsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/projects',
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['Project'],
  endpoints: (builder) => ({
    getProjects: builder.query({
      query: () => '',
      providesTags: ['Project'],
    }),
    getProjectById: builder.query({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Project', id }],
    }),
    createProject: builder.mutation({
      query: (project) => ({
        url: '',
        method: 'POST',
        body: project,
      }),
      invalidatesTags: ['Project'],
    }),
    updateProject: builder.mutation({
      query: ({ id, ...patch }) => ({
        url: `/${id}`,
        method: 'PUT',
        body: patch,
      }),
      invalidatesTags: (result, error, { id }) => ['Project', { type: 'Project', id }],
    }),
    deleteProject: builder.mutation({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Project'],
    }),
    inviteMember: builder.mutation({
      query: ({ id, email }) => ({
        url: `/${id}/invite`,
        method: 'POST',
        body: { email },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Project', id }],
    }),
    // ✅ Accept project invite
    acceptInvite: builder.mutation({
      query: (projectId) => ({
        url: `/${projectId}/accept-invite`,
        method: 'POST',
      }),
      invalidatesTags: ['Project'], // refetches project list so new project appears in sidebar
    }),
    // ✅ Decline project invite
    declineInvite: builder.mutation({
      query: (projectId) => ({
        url: `/${projectId}/decline-invite`,
        method: 'POST',
      }),
      invalidatesTags: ['Project'],
    }),
  }),
});

export const {
  useGetProjectsQuery,
  useGetProjectByIdQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useInviteMemberMutation,
  useAcceptInviteMutation,   // ✅ added
  useDeclineInviteMutation,  // ✅ added
} = projectsApi;